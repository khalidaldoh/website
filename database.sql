-- Enable necessary extensions
create extension if not exists "vector" with schema "extensions";
create extension if not exists "uuid-ossp" with schema "extensions";

-- Create custom user profiles table (extends Supabase auth.users)
create table public.user_profiles (
    id uuid references auth.users(id) on delete cascade primary key,
    email text unique not null,
    full_name text,
    role text not null default 'teacher' check (role in ('teacher', 'admin')),
    avatar_url text,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- Enable RLS on user_profiles
alter table public.user_profiles enable row level security;

-- Create policy for user_profiles
create policy "Users can view their own profile" 
    on public.user_profiles for select 
    using (auth.uid() = id);

create policy "Users can update their own profile" 
    on public.user_profiles for update 
    using (auth.uid() = id);

-- Create documents table for RAG system
create table public.documents (
    id uuid default gen_random_uuid() primary key,
    content text not null,
    source text not null, -- 'room_data', 'report_data', etc.
    source_id text, -- reference to external ID if applicable
    metadata jsonb default '{}',
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- Enable RLS on documents
alter table public.documents enable row level security;

-- Create policy for documents (admins can manage, teachers can read)
create policy "Admins can manage documents" 
    on public.documents for all 
    using (
        exists (
            select 1 from public.user_profiles 
            where id = auth.uid() and role = 'admin'
        )
    );

create policy "Teachers can view documents" 
    on public.documents for select 
    using (
        exists (
            select 1 from public.user_profiles 
            where id = auth.uid()
        )
    );

-- Create document chunks table with vector embeddings
create table public.document_chunks (
    id uuid default gen_random_uuid() primary key,
    document_id uuid references public.documents(id) on delete cascade not null,
    content text not null,
    embedding vector(1536), -- OpenAI ada-002 embedding size
    metadata jsonb default '{}',
    created_at timestamptz default now() not null
);

-- Enable RLS on document_chunks
alter table public.document_chunks enable row level security;

-- Create policy for document_chunks (same as documents)
create policy "Admins can manage document chunks" 
    on public.document_chunks for all 
    using (
        exists (
            select 1 from public.user_profiles 
            where id = auth.uid() and role = 'admin'
        )
    );

create policy "Teachers can view document chunks" 
    on public.document_chunks for select 
    using (
        exists (
            select 1 from public.user_profiles 
            where id = auth.uid()
        )
    );

-- Create index for vector similarity search
create index on public.document_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- Create function to handle user profile creation
create or replace function public.handle_new_user() 
returns trigger 
language plpgsql 
security definer set search_path = public
as $$
begin
    insert into public.user_profiles (id, email, full_name)
    values (new.id, new.email, new.raw_user_meta_data->>'full_name');
    return new;
end;
$$;

-- Create trigger for new user registration
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- Create function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

-- Create triggers for updated_at
create trigger handle_updated_at before update on public.user_profiles
    for each row execute procedure public.handle_updated_at();

create trigger handle_updated_at before update on public.documents
    for each row execute procedure public.handle_updated_at();

-- Function for similarity search
create or replace function match_documents (
  query_embedding vector(1536),
  match_threshold float default 0.78,
  match_count int default 10
)
returns table (
  id uuid,
  document_id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language sql stable
as $$
  select
    dc.id,
    dc.document_id,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  where 1 - (dc.embedding <=> query_embedding) > match_threshold
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;
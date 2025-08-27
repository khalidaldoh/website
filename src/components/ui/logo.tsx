import React from "react";
import Image from "next/image";

const Logo: React.FC = () => (
    <Image
        src="/classsight-logo.svg"
        alt="ClassSight Logo"
        width={80}
        height={80}
        style={{ display: "block" }}
    />
);

export default Logo;
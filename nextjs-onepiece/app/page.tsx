import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-background ">
      <nav>
        <ul>
          <li>
            <Link href="/encyclopedie">Encyclopédie</Link>
          </li>
        </ul>
      </nav>
      <p>bonjour papa</p>
    </div>
  );
}

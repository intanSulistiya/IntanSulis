import { Fragment } from "react";

/** Kata demi kata muncul dari kabur (gaya BlurText). Murni CSS, teks tetap ada di HTML. */
export default function BlurText({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="kata kabur" style={{ animationDelay: `${delay + i * 70}ms` }}>
            {word}
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

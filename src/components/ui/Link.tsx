export function Link({ href, children, external = true }: { href: string; children: string; external?: boolean }) {
  return (
    <a className="draw-link" href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
      {children}
    </a>
  );
}

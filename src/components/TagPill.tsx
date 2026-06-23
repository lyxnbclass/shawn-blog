type TagPillProps = {
  children: string;
};

export function TagPill({ children }: TagPillProps) {
  return <span className="tag-pill">{children}</span>;
}

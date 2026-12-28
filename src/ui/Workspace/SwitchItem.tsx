interface Props {
  selected: boolean;
  onSelect: () => void;
  title: string;
  count?: number;
}

export const SwitchItem = ({ selected, onSelect, title, count }: Props) => {
  return (
    <button type="button" aria-pressed={selected} onClick={onSelect}>
      {title}
      {count !== undefined ? <span>{count}</span> : null}
    </button>
  );
};

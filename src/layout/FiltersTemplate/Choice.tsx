interface Props {
  value: string;
  current: string;
  select: () => void;
}

export const Choice = ({ value, current, select }: Props) => {
  return (
    <label>
      <input type="radio" name="format" checked={current === value} onChange={select} />
      {value || 'Любой'}
    </label>
  );
};

import { useState, useRef } from 'react';

export const useCandidateSelection = () => {
  const [selectedId, setSelectedId] = useState<number>();
  const listOffset = useRef(0);

  const openCandidate = (id: number) => {
    listOffset.current = window.scrollY;
    setSelectedId(id);
    window.scrollTo(0, 0);
  };

  const returnToList = () => {
    setSelectedId(undefined);
    requestAnimationFrame(() => window.scrollTo(0, listOffset.current));
  };

  return { selectedId, openCandidate, returnToList };
};

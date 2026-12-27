let players = 0;

export function markPlayerOpen(): () => void {
  players++;
  return () => {
    players--;
  };
}

export function playerOpen(): boolean {
  return players > 0;
}

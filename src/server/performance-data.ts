export type Robot = {
  name: string;
  weapon: string;
  sourceUrl: string;
};

export type Fight = {
  season: string;
  episode: string;
  red: string;
  blue: string;
  winner: string;
  method: string;
  duration: string;
  sourceUrl: string;
};

// Verified historical records from official BattleBots robot-profile pages.
// Keep this small catalogue honest: add fights only after a source explicitly states the result.
export const robots: Robot[] = [
  { name: "End Game", weapon: "Vertical spinner", sourceUrl: "https://battlebots.com/robot/end-game/" },
  { name: "Hydra", weapon: "Flipper", sourceUrl: "https://battlebots.com/robot/hydra-2021/" },
  { name: "SawBlaze", weapon: "Hammer saw", sourceUrl: "https://battlebots.com/robot/end-game/" },
  { name: "Witch Doctor", weapon: "Vertical spinner", sourceUrl: "https://battlebots.com/robot/end-game/" }
];

export const fights: Fight[] = [
  {
    season: "2021",
    episode: "601",
    red: "Hydra",
    blue: "End Game",
    winner: "End Game",
    method: "KO",
    duration: "1m36s",
    sourceUrl: "https://battlebots.com/robot/hydra-2021/"
  },
  {
    season: "2021",
    episode: "605",
    red: "End Game",
    blue: "Witch Doctor",
    winner: "End Game",
    method: "KO",
    duration: "1m8s",
    sourceUrl: "https://battlebots.com/robot/end-game/"
  }
];

export function getMatchup(left: string, right: string) {
  const selectedRobots = [
    robots.find((robot) => robot.name === left),
    robots.find((robot) => robot.name === right)
  ];

  if (selectedRobots.some((robot) => !robot)) return null;

  const headToHead = fights.filter(
    (fight) =>
      (fight.red === left && fight.blue === right) ||
      (fight.red === right && fight.blue === left)
  );

  return {
    left: selectedRobots[0],
    right: selectedRobots[1],
    headToHead,
    sourceCount: new Set(headToHead.map((fight) => fight.sourceUrl)).size
  };
}

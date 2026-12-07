export type Habit = {
  id: string;
  name: string;
  completions: Date[];
  archived?: boolean;
};

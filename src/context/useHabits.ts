import { createContext, useContext } from "react";
import type { Habit } from "../types/habit";
import type { CardBrief, CollectedCard, Pack } from "../types/card";

export type AuthUser = {
  id: string;
  email: string;
  username: string;
  packPoints: number;
  preferredPack: string;
};

type Context = {
  user: AuthUser | null;
  habits: Habit[];
  packPoints: number;
  preferredPack: string;
  collectedCards: CollectedCard[];
  wishlist: CardBrief[];
  unseenGifts: number;
  login: (email: string, password: string) => Promise<string | null>;
  signup: (
    email: string,
    username: string,
    password: string,
  ) => Promise<string | null>;
  logout: () => Promise<void>;
  claimPack: (pack: Pack) => void;
  setPreferredPack: (packId: string) => void;
  refreshData: () => Promise<void>;
  toggleWishlist: (card: CardBrief) => void;
  refreshUnseenGifts: () => Promise<void>;
  markGiftsSeen: () => void;
  addHabit: (name: string) => void;
  deleteHabit: (id: string) => void;
  toggleHabit: (id: string, date: Date) => void;
  renameHabit: (id: string, newName: string) => void;
};

export const HabitContext = createContext<null | Context>(null);

export function useHabits() {
  const habitContext = useContext(HabitContext);
  if (habitContext == null) throw new Error("Null context");

  return habitContext;
}

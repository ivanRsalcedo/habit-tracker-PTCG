import { useCallback, useEffect, useState, type ReactNode } from "react";
import { format, isSameDay, parseISO } from "date-fns";
import type { Habit } from "../types/habit";
import type { CardBrief, CollectedCard, Pack } from "../types/card";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { COMPLETIONS_PER_PACK } from "../utils/rewards";
import { HabitContext, type AuthUser } from "./useHabits";

type HabitProviderProps = {
  children: ReactNode;
};

type ApiData = {
  packPoints: number;
  preferredPack: string;
  habits: { id: string; name: string; completions: string[] }[];
  cards: CollectedCard[];
  wishlist: CardBrief[];
};

function mergeCards(current: CollectedCard[], newCards: CardBrief[]) {
  const cardsById = new Map(current.map((card) => [card.id, card]));
  for (const card of newCards) {
    const existing = cardsById.get(card.id);
    cardsById.set(card.id, {
      ...card,
      count: (existing?.count ?? 0) + 1,
    });
  }
  return [...cardsById.values()];
}

export function HabitProvider({ children }: HabitProviderProps) {
  // no account state
  const [storedHabits, setLocalHabits] = useLocalStorage<Habit[]>("Habits", []);
  const [localCards, setLocalCards] = useLocalStorage<CollectedCard[]>(
    "HabitCards",
    [],
  );
  const [localPoints, setLocalPoints] = useLocalStorage(
    "HabitPackCompletions",
    0,
  );
  const [localPreferredPack, setLocalPreferredPack] = useLocalStorage(
    "HabitPreferredPack",
    "base1",
  );

  // with account state
  const [user, setUser] = useState<AuthUser | null>(null);
  const [remoteHabits, setRemoteHabits] = useState<Habit[]>([]);
  const [remoteCards, setRemoteCards] = useState<CollectedCard[]>([]);
  const [remotePoints, setRemotePoints] = useState(0);
  const [remotePreferredPack, setRemotePreferredPack] = useState("base1");
  const [wishlist, setWishlist] = useState<CardBrief[]>([]);
  const [unseenGifts, setUnseenGifts] = useState(0);

  const habits = user
    ? remoteHabits
    : storedHabits.filter((habit) => !habit.archived);
  const collectedCards = user ? remoteCards : localCards;
  const packPoints = user ? remotePoints : localPoints;
  const preferredPack = user ? remotePreferredPack : localPreferredPack;
  const setHabits = user ? setRemoteHabits : setLocalHabits;
  const setCards = user ? setRemoteCards : setLocalCards;
  const setPoints = user ? setRemotePoints : setLocalPoints;

  const refreshUnseenGifts = useCallback(async () => {
    const res = await fetch("/api/gifts/unseen").catch(() => null);
    if (!res?.ok) return;
    const data = await res.json();
    setUnseenGifts(data.count);
  }, []);

  const loadUserData = useCallback(async () => {
    const res = await fetch("/api/data");
    if (!res.ok) return;
    const data = (await res.json()) as ApiData;
    setRemotePoints(data.packPoints);
    setRemotePreferredPack(data.preferredPack);
    setWishlist(data.wishlist);
    setRemoteCards(data.cards);
    setRemoteHabits(
      data.habits.map((h) => ({
        id: h.id,
        name: h.name,
        completions: h.completions.map((d) => parseISO(d)),
      })),
    );
    await refreshUnseenGifts();
  }, [refreshUnseenGifts]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then(async (me: AuthUser | null) => {
        if (!active || !me) return;
        setUser(me);
        await loadUserData();
      })
      .catch(() => {
        // API unavailable
      });
    return () => {
      active = false;
    };
  }, [loadUserData]);

  async function login(email: string, password: string) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? "Could not sign in.";
    setUser(data);
    await loadUserData();
    return null;
  }

  async function signup(email: string, username: string, password: string) {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password }),
    });
    const data = await res.json();
    if (!res.ok) return data.error ?? "Could not create account.";
    setUser(data);
    await loadUserData();
    return null;
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setRemoteHabits([]);
    setRemoteCards([]);
    setRemotePoints(0);
    setRemotePreferredPack("base1");
    setWishlist([]);
    setUnseenGifts(0);
  }

  function setPreferredPack(packId: string) {
    if (user) {
      setRemotePreferredPack(packId);
      fetch("/api/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredPack: packId }),
      });
      return;
    }

    setLocalPreferredPack(packId);
  }

  function claimPack(pack: Pack) {
    setCards((curr) => mergeCards(curr, pack.cards));
    setPoints((curr) => Math.max(0, curr - COMPLETIONS_PER_PACK));

    if (user) {
      setWishlist((curr) =>
        curr.filter((item) => !pack.cards.some((card) => card.id === item.id)),
      );
      fetch("/api/packs/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cards: pack.cards }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) setRemotePoints(data.packPoints);
        });
    }
  }

  function toggleWishlist(card: CardBrief) {
    if (!user) return;
    const wishlisted = wishlist.some((item) => item.id === card.id);
    const item = { id: card.id, name: card.name, image: card.image };

    setWishlist((curr) =>
      wishlisted ? curr.filter((w) => w.id !== card.id) : [...curr, item],
    );

    if (wishlisted) {
      fetch(`/api/wishlist/${encodeURIComponent(card.id)}`, {
        method: "DELETE",
      });
    } else {
      fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
    }
  }

  const markGiftsSeen = useCallback(() => {
    setUnseenGifts(0);
    fetch("/api/gifts/seen", { method: "POST" });
  }, []);

  function addHabit(name: string) {
    if (user) {
      fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((created) => {
          if (created) {
            setRemoteHabits((curr) => [
              ...curr,
              { id: created.id, name: created.name, completions: [] },
            ]);
          }
        });
      return;
    }

    setLocalHabits((curr) => [
      ...curr,
      { id: crypto.randomUUID(), name, completions: [] },
    ]);
  }

  function deleteHabit(id: string) {
    if (user) {
      setRemoteHabits((curr) => curr.filter((h) => h.id !== id));
      fetch(`/api/habits/${id}`, { method: "DELETE" });
      return;
    }

    setLocalHabits((curr) =>
      curr.map((habit) =>
        habit.id === id ? { ...habit, archived: true } : habit,
      ),
    );
  }

  function toggleHabit(id: string, date: Date) {
    const habit = (user ? remoteHabits : storedHabits).find((h) => h.id === id);
    if (!habit) return;
    const alreadyDone = habit.completions.some((c) => isSameDay(c, date));

    setPoints((curr) => Math.max(0, curr + (alreadyDone ? -1 : 1)));
    setHabits((curr) =>
      curr.map((h) => {
        if (h.id !== id) return h;
        const completions = alreadyDone
          ? h.completions.filter((c) => !isSameDay(c, date))
          : [...h.completions, date];
        return { ...h, completions };
      }),
    );

    if (user) {
      fetch(`/api/habits/${id}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: format(date, "yyyy-MM-dd") }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) setRemotePoints(data.packPoints);
        });
    }
  }

  function renameHabit(id: string, newName: string) {
    const trimmed = newName.trim();
    if (trimmed === "") return;

    setHabits((curr) =>
      curr.map((h) => (h.id === id ? { ...h, name: trimmed } : h)),
    );

    if (user) {
      fetch(`/api/habits/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
    }
  }

  return (
    <HabitContext
      value={{
        user,
        habits,
        packPoints,
        preferredPack,
        collectedCards,
        wishlist,
        unseenGifts,
        login,
        signup,
        logout,
        claimPack,
        setPreferredPack,
        refreshData: loadUserData,
        toggleWishlist,
        refreshUnseenGifts,
        markGiftsSeen,
        addHabit,
        deleteHabit,
        toggleHabit,
        renameHabit,
      }}
    >
      {children}
    </HabitContext>
  );
}

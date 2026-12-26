import { useCallback, useEffect, useId, useState, type SubmitEvent } from "react";
import { format } from "date-fns";
import { IconRefresh, IconUserX } from "@tabler/icons-react";
import { useHabits } from "../../context/useHabits";
import { Button } from "../Button";
import { CardArt } from "../CardArt";
import { Input } from "../Input";
import { FriendWishlistDialog } from "./FriendWishlistDialog";
import { Modal } from "./Modal";

type FriendUser = { id: string; username: string };
type FriendEntry = { friendshipId: string; user: FriendUser };
type FriendsData = {
  friends: FriendEntry[];
  incoming: FriendEntry[];
  sent: FriendEntry[];
};
type GiftEntry = {
  id: string;
  sender: { username: string };
  cardId: string;
  cardName: string;
  cardImage: string;
  seen: boolean;
  createdAt: string;
};

export function FriendsDialog({ onClose }: { onClose: () => void }) {
  const { user, unseenGifts, refreshUnseenGifts, markGiftsSeen } = useHabits();
  const [tab, setTab] = useState<"friends" | "gifts">("friends");
  const [data, setData] = useState<FriendsData | null>(null);
  const [gifts, setGifts] = useState<GiftEntry[] | null>(null);
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewingFriend, setViewingFriend] = useState<FriendUser | null>(null);
  const [removingFriend, setRemovingFriend] = useState<FriendEntry | null>(
    null,
  );
  const removeDescId = useId();

  const loadFriends = useCallback(async () => {
    const res = await fetch("/api/friends");
    if (res.ok) setData(await res.json());
  }, []);

  const loadGifts = useCallback(async () => {
    const res = await fetch("/api/gifts");
    if (!res.ok) return;
    setGifts(await res.json());
    markGiftsSeen();
  }, [markGiftsSeen]);

  async function refresh() {
    setIsRefreshing(true);
    try {
      await Promise.all([
        loadFriends(),
        tab === "gifts" ? loadGifts() : refreshUnseenGifts(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }

  // load friends and unseen gift count when dialog opens
  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/friends")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json) setData(json);
      });
    void refreshUnseenGifts();
    return () => {
      active = false;
    };
  }, [user, refreshUnseenGifts]);

  // load gifts on switching to gifts tab
  useEffect(() => {
    if (!user || tab !== "gifts") return;
    let active = true;
    fetch("/api/gifts")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setGifts(json);
        markGiftsSeen();
      });
    return () => {
      active = false;
    };
  }, [user, tab, markGiftsSeen]);

  async function sendRequest(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const res = await fetch("/api/friends/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });
    if (!res.ok) {
      const json = await res.json();
      setMessage(json.error ?? "Could not send request.");
      return;
    }
    setUsername("");
    setMessage("Friend request sent!");
    await loadFriends();
  }

  async function acceptFriend(id: string) {
    await fetch(`/api/friends/${id}/accept`, { method: "POST" });
    await loadFriends();
  }

  async function removeFriend(id: string) {
    await fetch(`/api/friends/${id}`, { method: "DELETE" });
    await loadFriends();
  }

  if (!user) {
    return (
      <Modal title="Friends" onClose={onClose}>
        <p className="mt-4 text-muted">Sign in to add friends and send gifts.</p>
      </Modal>
    );
  }

  if (viewingFriend) {
    return (
      <FriendWishlistDialog
        friend={viewingFriend}
        onClose={() => setViewingFriend(null)}
      />
    );
  }

  if (removingFriend) {
    return (
      <Modal
        title="Remove friend?"
        descriptionId={removeDescId}
        onClose={() => setRemovingFriend(null)}
      >
        <p id={removeDescId} className="mt-2 break-words">
          Remove <strong>{removingFriend.user.username}</strong> from your
          friends list?
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setRemovingFriend(null)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={async () => {
              const id = removingFriend.friendshipId;
              setRemovingFriend(null);
              await removeFriend(id);
            }}
          >
            Remove friend
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Friends" size="wide" onClose={onClose}>
      <div className="mt-4 flex h-[26rem] max-h-[65vh] flex-col gap-4">
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant={tab === "friends" ? "primary" : "secondary"}
            className="px-3 py-1 text-sm"
            onClick={() => setTab("friends")}
          >
            Friends
          </Button>
          <Button
            variant={tab === "gifts" ? "primary" : "secondary"}
            className="px-3 py-1 text-sm"
            onClick={() => setTab("gifts")}
          >
            Gifts{unseenGifts > 0 ? ` (${unseenGifts})` : ""}
          </Button>
          <Button
            variant="secondary"
            className="ml-auto p-1.5"
            aria-label="Refresh friends and gifts"
            title="Refresh"
            disabled={isRefreshing}
            onClick={refresh}
          >
            <IconRefresh size={18} aria-hidden="true" />
          </Button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
          {tab === "friends" && (
            <>
              {message && <p className="text-sm text-gold">{message}</p>}
              <form onSubmit={sendRequest} className="flex gap-2">
                <Input
                  className="flex-1"
                  placeholder="Add friend by username…"
                  aria-label="Friend username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
                <Button type="submit" disabled={!username.trim()}>
                  Add
                </Button>
              </form>

              {data && data.incoming.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-muted">
                    Incoming Requests
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {data.incoming.map((request) => (
                      <li
                        key={request.friendshipId}
                        className="flex items-center justify-between rounded bg-page/40 px-3 py-2"
                      >
                        <span>{request.user.username}</span>
                        <div className="flex gap-2">
                          <Button
                            className="px-3 py-1 text-xs"
                            onClick={() => acceptFriend(request.friendshipId)}
                          >
                            Accept
                          </Button>
                          <Button
                            variant="secondary"
                            className="px-3 py-1 text-xs"
                            onClick={() => removeFriend(request.friendshipId)}
                          >
                            Decline
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-muted">
                  Friends
                </h3>
                {!data ? (
                  <p className="text-sm text-muted">Loading…</p>
                ) : data.friends.length === 0 ? (
                  <p className="text-sm text-muted">No friends yet.</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {data.friends.map((friend) => (
                      <li
                        key={friend.friendshipId}
                        className="flex items-center justify-between gap-2 rounded bg-page/40 px-3 py-2"
                      >
                        <span className="min-w-0 truncate">
                          {friend.user.username}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                          <Button
                            className="px-3 py-1 text-xs"
                            onClick={() => setViewingFriend(friend.user)}
                          >
                            Wishlist
                          </Button>
                          <Button
                            variant="secondary"
                            className="p-2"
                            aria-label={`Remove ${friend.user.username}`}
                            title={`Remove ${friend.user.username}`}
                            onClick={() => setRemovingFriend(friend)}
                          >
                            <IconUserX size={18} aria-hidden="true" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {data && data.sent.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-muted">
                    Sent Requests
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {data.sent.map((request) => (
                      <li
                        key={request.friendshipId}
                        className="flex items-center justify-between rounded bg-page/40 px-3 py-2 text-sm text-muted"
                      >
                        <span>{request.user.username} (pending)</span>
                        <Button
                          variant="secondary"
                          className="px-2 py-1 text-xs"
                          onClick={() => removeFriend(request.friendshipId)}
                        >
                          Cancel
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {tab === "gifts" &&
            (!gifts ? (
              <p className="text-sm text-muted">Loading…</p>
            ) : gifts.length === 0 ? (
              <p className="text-sm text-muted">No gifts yet.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {gifts.map((gift) => (
                  <li
                    key={gift.id}
                    className="flex items-center gap-3 rounded bg-page/40 px-3 py-2"
                  >
                    <div className="w-10 shrink-0">
                      <CardArt
                        card={{
                          id: gift.cardId,
                          name: gift.cardName,
                          image: gift.cardImage,
                        }}
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0">
                      <p>
                        <strong>{gift.sender.username}</strong> sent you{" "}
                        {gift.cardName}
                      </p>
                      <p className="text-xs text-muted">
                        {format(new Date(gift.createdAt), "MMM d")}
                        {!gift.seen && " · New"}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ))}
        </div>
      </div>
    </Modal>
  );
}

import React, { createContext, useContext, useState } from "react";

type UserContextType = {
    userId: number | null;
    setUserId: (id: number | null) => void;
    username: string | null;
    setUsername: (name: string | null) => void;

    points: number;
    setPoints: (pts: number) => void;
};

const UserContext = createContext<UserContextType>({
    userId: null,
    setUserId: () => { },
    username: null,
    setUsername: () => { },

    points: 0,
    setPoints: () => { },
});

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [userId, setUserId] = useState<number | null>(null);
    const [username, setUsername] = useState<string | null>(null);

    const [points, setPoints] = useState<number>(0);

    return (
        <UserContext.Provider
            value={{
                userId,
                setUserId,
                username,
                setUsername,
                points,
                setPoints,
            }}
        >
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    return useContext(UserContext);
}

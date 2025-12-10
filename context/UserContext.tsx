import React, { createContext, useContext, useState } from "react";

type UserContextType = {
    userId: number | null;
    setUserId: (id: number | null) => void;
    username: string | null;
    setUsername: (name: string | null) => void;
};

const UserContext = createContext<UserContextType>({
    userId: null,
    setUserId: () => { },
    username: null,
    setUsername: () => { },

    
});

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [userId, setUserId] = useState<number | null>(null);
    const [username, setUsername] = useState<string | null>(null);
    return (
        <UserContext.Provider value={{ userId, setUserId, username, setUsername }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    return useContext(UserContext);
}

import "../../global.css";
import { router, Stack, useSegments } from "expo-router";
import { onAuthStateChanged, User } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "../../firebaseConfig";

export default function RootLayout() {

   const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const segments = useSegments();

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    const onAuth = !segments[0];

    if (user && onAuth) router.replace("/home");
    if (!user && segments[0] === "home") router.replace("/");
  }, [user, ready, segments]);

  if (!ready) return null;


  return <Stack screenOptions={{ headerShown: false }}/>;
}

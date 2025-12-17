import { stackServerApp } from "@/stack/server";
import { redirect } from "next/navigation";

export const getUser = async () => {
  const user = await stackServerApp.getUser();
  if (!user) {
    redirect("/sign-in");
  } else return user;
};

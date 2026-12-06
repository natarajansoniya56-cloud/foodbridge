import { signOut } from "firebase/auth";
import { auth } from "./firebase";

export const logoutUser = async () => {
  try {
    await signOut(auth);
    console.log("User logged out successfully");
  } catch (error) {
    console.log("Logout error:", error);
  }
};
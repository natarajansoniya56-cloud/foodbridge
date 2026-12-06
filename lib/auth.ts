import { auth, db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";

export async function getUserRole(uid: string) {
  const docRef = doc(db, "users", uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return docSnap.data().role;
  }

  return null;
}
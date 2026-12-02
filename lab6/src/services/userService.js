import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../config/firebase";

function getVerifiedUserDocRef(uid) {
  const currentUser = auth.currentUser;
  if (!currentUser || !uid || currentUser.uid !== uid) {
    throw new Error("Доступ заборонено: користувач може працювати лише зі своїм профілем.");
  }
  return doc(db, "users", currentUser.uid);
}

export async function getUserProfile(uid) {
  const ref = getVerifiedUserDocRef(uid);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    return null;
  }
  return snapshot.data();
}

export async function saveUserProfile(uid, { name, age, city, email }) {
  const ref = getVerifiedUserDocRef(uid);
  const snapshot = await getDoc(ref);

  const payload = {
    name: name.trim(),
    age: Number(age),
    city: city.trim(),
    email: email ?? auth.currentUser?.email ?? "",
    updatedAt: serverTimestamp(),
  };

  if (snapshot.exists()) {
    await updateDoc(ref, payload);
  } else {
    await setDoc(ref, {
      ...payload,
      createdAt: serverTimestamp(),
    });
  }
}

export async function deleteUserProfile(uid) {
  const ref = getVerifiedUserDocRef(uid);
  await deleteDoc(ref);
}
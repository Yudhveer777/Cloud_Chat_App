import { db } from './firebase';
import { 
  addDoc, collection, serverTimestamp, query, orderBy, onSnapshot, where, doc, updateDoc, arrayUnion
} from 'firebase/firestore';

export interface Message {
  id: string;
  text: string;
  senderId: string;
  createdAt: any;
  readBy: string[];
  attachmentUrl?: string;
}

export interface Room {
  id: string;
  name: string;
  members: string[];
  createdAt: any;
}

export const createRoom = async (name: string, members: string[]) => {
  return addDoc(collection(db, 'rooms'), {
    name,
    members,
    createdAt: serverTimestamp()
  });
};

export const joinRoom = async (roomId: string, userId: string) => {
  const roomRef = doc(db, 'rooms', roomId);
  return updateDoc(roomRef, {
    members: arrayUnion(userId)
  });
};

export const watchRooms = (userId: string, cb: (rooms: Room[]) => void) => {
  const q = query(collection(db, 'rooms'), where('members', 'array-contains', userId));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Room)));
  });
};

export const watchMessages = (roomId: string, cb: (msgs: Message[]) => void) => {
  const q = query(collection(db, `rooms/${roomId}/messages`), orderBy('createdAt'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Message)));
  });
};

export const sendMessage = async (roomId: string, senderId: string, text: string, attachmentUrl?: string) => {
  const payload: any = {
    text,
    senderId,
    createdAt: serverTimestamp(),
    readBy: [senderId]
  };
  if (attachmentUrl) {
    payload.attachmentUrl = attachmentUrl;
  }
  return addDoc(collection(db, `rooms/${roomId}/messages`), payload);
};

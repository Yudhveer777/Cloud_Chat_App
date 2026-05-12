import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export const uploadAttachment = async (roomId: string, file: File): Promise<string> => {
  // Generate a somewhat unique filename
  const randomName = Math.random().toString(36).substring(2, 15) + "_" + file.name;
  const fileRef = ref(storage, `rooms/${roomId}/${randomName}`);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
};

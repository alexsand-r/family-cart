// services
import { db } from "../firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
} from "firebase/firestore";
import type { Product } from "../types/Product";

const COLLECTION_NAME = "products";

export function subscribeToProducts(
  onUpdate: (products: Product[]) => void,
  onError?: (error: Error) => void,
): () => void {
  const colRef = collection(db, COLLECTION_NAME);

  return onSnapshot(
    colRef,
    (snapshot) => {
      const products = snapshot.docs.map((itemDoc) => ({
        ...(itemDoc.data() as Product),
        id: itemDoc.id, // Firestore використовує doc.id
      }));
      onUpdate(products);
    },
    (error) => {
      if (onError) {
        onError(error);
      }
    },
  );
}

export async function updateProduct(
  id: string,
  updatedData: Partial<Product>,
): Promise<Product> {
  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, updatedData);
  return { id, ...updatedData } as Product;
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION_NAME, id));
}

export async function addProduct(product: Product): Promise<Product> {
  const docRef = await addDoc(collection(db, COLLECTION_NAME), product);
  return { ...product, id: docRef.id };
}

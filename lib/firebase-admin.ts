// import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const REVIEWS_COLLECTION = "reviews";

function getFirebaseAdminApp() {
  const existingApp = getApps().find((app) => app.name === "reviews-admin");
  if (existingApp) return existingApp;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!projectId || !serviceAccountJson) {
    throw new Error(
      "Firebase Admin is not configured. Set FIREBASE_PROJECT_ID and FIREBASE_SERVICE_ACCOUNT_JSON.",
    );
  }

  let serviceAccount: {
    project_id?: string;
    client_email?: string;
    private_key?: string;
  };

  try {
    serviceAccount = JSON.parse(serviceAccountJson);
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON.");
  }

  if (!serviceAccount.client_email || !serviceAccount.private_key) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_JSON must include client_email and private_key.",
    );
  }

  if (serviceAccount.project_id && serviceAccount.project_id !== projectId) {
    throw new Error(
      "FIREBASE_PROJECT_ID does not match the service account project_id.",
    );
  }

  return initializeApp(
    {
      credential: cert({
        projectId,
        clientEmail: serviceAccount.client_email,
        privateKey: serviceAccount.private_key.replace(/\\n/g, "\n"),
      }),
      projectId,
    },
    "reviews-admin",
  );
}

export function getReviewsCollection() {
  return getFirestore(getFirebaseAdminApp()).collection(REVIEWS_COLLECTION);
}

"use client";

import { Toaster } from "react-hot-toast";

export const AppToaster = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: "#111826",
          color: "#dbeafe",
          border: "1px solid #243248"
        }
      }}
    />
  );
};

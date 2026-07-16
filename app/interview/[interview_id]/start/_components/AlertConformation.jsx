"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

/**
 * Confirm before ending the interview.
 * Controlled open state so Cancel always closes the dialog.
 */
const AlertConformation = ({ children, stopInterview }) => {
  const [open, setOpen] = useState(false);

  const handleEnd = (e) => {
    e?.preventDefault?.();
    setOpen(false);
    // Let the dialog close first, then end the session
    setTimeout(() => {
      stopInterview?.();
    }, 50);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {/* asChild avoids nested <button> which breaks Cancel / outside-click */}
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="bg-white text-gray-900 border-gray-200 z-[100]">
        <AlertDialogHeader>
          <AlertDialogTitle>End interview?</AlertDialogTitle>
          <AlertDialogDescription className="text-gray-600">
            This will stop the call and generate your AI scorecard so you can
            review feedback and share your result.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            type="button"
            onClick={() => setOpen(false)}
            className="cursor-pointer"
          >
            Keep practicing
          </AlertDialogCancel>
          <AlertDialogAction
            type="button"
            onClick={handleEnd}
            className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
          >
            End & get scorecard
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AlertConformation;

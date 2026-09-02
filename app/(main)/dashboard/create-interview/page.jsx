"use client";

import { Progress } from "@/components/ui/progress";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import FormContainer from "./_components/FormContainer";
import QuestionList from "./_components/QuestionList";
import { toast } from "sonner";
import InterviewLink from "./_components/InterviewLink";

const CreateInterview = () => {
  const router = useRouter();
  const [step, setstep] = useState(1);
  const [formData, setformData] = useState();
  const [interviewId, setinterviewId] = useState();

  const onHandleInputChanges = (field, value) => {
    setformData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  const onGoToNext = () => {
    if (
      !formData?.jobPosition ||
      !formData?.jobDescription ||
      !formData?.duration ||
      !formData?.type
    ) {
      toast("Please enter all detail");
      return;
    }
    setstep(step + 1);
  };

  const onCreateLink = (interview_id, extras = {}) => {
    setinterviewId(interview_id);
    setformData((prev) => ({
      ...prev,
      ...(extras.questionList ? { questionList: extras.questionList } : {}),
    }));
    setstep(3);
  };

  return (
    <div className="mt-10 px-10 md:px-24 lg:px-44 xl:px-56 text-white">
      <div className="gap-5 flex items-center">
        <button
          type="button"
          aria-label="Go back"
          onClick={() => router.back()}
          className="p-1 rounded-lg hover:bg-white/10"
        >
          <ArrowLeft className="cursor-pointer" />
        </button>
        <h2 className="font-bold text-2xl text-white">Create New Interview</h2>
      </div>
      <Progress
        value={step * 33}
        className="my-5 bg-white/15 [&>[data-slot=progress-indicator]]:bg-gradient-to-r [&>[data-slot=progress-indicator]]:from-purple-500 [&>[data-slot=progress-indicator]]:to-pink-500"
      />
      {step == 1 ? (
        <FormContainer
          onHandleInputChanges={onHandleInputChanges}
          GoToNext={() => onGoToNext()}
        />
      ) : step == 2 ? (
        <QuestionList
          formData={formData}
          onCreateLink={(interview_id, extras) =>
            onCreateLink(interview_id, extras)
          }
        />
      ) : step == 3 ? (
        <InterviewLink interview_id={interviewId} formData={formData} />
      ) : null}
    </div>
  );
};

export default CreateInterview;

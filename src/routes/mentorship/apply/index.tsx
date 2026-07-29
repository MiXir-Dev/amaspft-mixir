import { createFileRoute } from "@tanstack/react-router";

import { MentorshipApplicationFlow } from "@/components/mentorship-application/MentorshipApplicationFlow";

import { getMentorshipApplyHead } from "../-meta";

export const Route = createFileRoute("/mentorship/apply/")({
  head: () => getMentorshipApplyHead(),
  component: MentorshipApply,
});

function MentorshipApply() {
  return <MentorshipApplicationFlow />;
}

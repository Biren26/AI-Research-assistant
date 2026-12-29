"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Alert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/services/api-client";
import { createResearch } from "@/services/research";

// Mirrors the limits enforced by the API (ResearchCreate).
const MIN_LENGTH = 10;
const MAX_LENGTH = 2000;

const schema = z.object({
  question: z
    .string()
    .trim()
    .min(MIN_LENGTH, `Please enter at least ${MIN_LENGTH} characters.`)
    .max(MAX_LENGTH, `Keep your question under ${MAX_LENGTH} characters.`),
});

type FormValues = z.infer<typeof schema>;

export function NewResearchForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { question: "" } });

  const length = watch("question").length;

  const onSubmit = async ({ question }: FormValues) => {
    setServerError(null);

    try {
      const research = await createResearch(question);
      router.push(`/research/${research.id}`);
    } catch (error) {
      setServerError(errorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New research</h1>
        <p className="text-sm text-muted-foreground">
          Describe what you want to learn. Specific questions produce better reports.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Research question</CardTitle>
          <CardDescription>Research usually takes a few minutes to complete.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            {serverError && <Alert>{serverError}</Alert>}

            <div className="flex flex-col gap-2">
              <Label htmlFor="question">Your question</Label>
              <Textarea
                id="question"
                rows={6}
                placeholder="e.g. What are the main trade-offs between retrieval-augmented generation and fine-tuning?"
                aria-invalid={!!errors.question}
                aria-describedby="question-help"
                {...register("question")}
              />
              <div id="question-help" className="flex justify-between gap-4 text-sm">
                <span className="text-destructive">{errors.question?.message}</span>
                <span className="ml-auto text-muted-foreground tabular-nums">
                  {length}/{MAX_LENGTH}
                </span>
              </div>
            </div>

            <Button type="submit" size="lg" disabled={isSubmitting} className="self-start">
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {isSubmitting ? "Starting research…" : "Start research"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

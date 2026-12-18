import type { FormState } from "@/shared/api/types";
import { Button } from "@/shared/ui/button";
import { Field, Input, Textarea } from "@/shared/ui/input";

type Props = {
  action: (formData: FormData) => void;
  state: FormState;
  pending: boolean;
  submitLabel: string;
  initial?: { text: string; imageUrl: string }; // when editing: the post as it is now
};

// one form for a new post and for editing: text and/or an image link, errors under each field
export function PostForm({ action, state, pending, submitLabel, initial }: Props) {
  const errors = state?.errors ?? {};
  // after an error show what was typed, otherwise what the post has now
  const text = state?.values?.text ?? initial?.text ?? "";
  const imageUrl = state?.values?.imageUrl ?? initial?.imageUrl ?? "";

  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="What do you want to talk about?" error={errors.text}>
        <Textarea name="text" defaultValue={text} key={`text-${text}`} rows={6} maxLength={3000} autoFocus aria-invalid={Boolean(errors.text)} />
      </Field>
      <Field label="Image link (optional)" error={errors.imageUrl}>
        <Input name="imageUrl" defaultValue={imageUrl} key={`img-${imageUrl}`} placeholder="https://…" aria-invalid={Boolean(errors.imageUrl)} />
      </Field>
      {state?.message && !Object.keys(errors).length && <p className="text-sm font-semibold text-danger" role="alert">{state.message}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : submitLabel}</Button>
      </div>
    </form>
  );
}

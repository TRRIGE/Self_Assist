"use client";

import { useState } from "react";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { createClient } from "@/utils/supabase/supabase.client";

const supabase = createClient();

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const emailDraftSchema = z.object({
  to: z
    .string()
    .min(1, "Atleast one recipient is required")
    .refine((val) => {
      const emails = val.split(",").map((e) => e.trim());
      return emails.every((e) => z.string().email().safeParse(e).success);
    }, "One or more email addresses are invalid"),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Message body is required"),
  attachments: z
    .custom<File[]>(
      (val) => {
        if (!val) return true;
        const filesArray = Array.from(val as FileList | File[]);
        return filesArray.every((f) => f.size <= MAX_FILE_SIZE);
      },
      { message: "Each file must be smaller than 20 MB" },
    )
    .optional(),
});

type EmailFormData = z.infer<typeof emailDraftSchema>;

interface EmailDraftProps {
  onSend: (emailDraft: any) => void;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export function EmailDraft({ onSend, open, setOpen }: EmailDraftProps) {
  const [loading, setLoading] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);

  const form = useForm<EmailFormData>({
    resolver: zodResolver(emailDraftSchema),
    defaultValues: {
      to: "",
      subject: "",
      body: "",
      attachments: [],
    },
  });

  const { control, handleSubmit, reset } = form;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);

      // Merge with existing attachments
      const updatedFiles = [...attachments, ...newFiles];

      setAttachments(updatedFiles);

      // Update RHF field as well
      form.setValue("attachments", updatedFiles);
    }
  };

  const uploadAttachments = async () => {
    const uploadedUrls: string[] = [];

    for (const file of attachments) {
      const filePath = `private/${Date.now()}-${file.name}`;

      const { data, error } = await supabase.storage
        .from("attachments")
        .upload(filePath, file, { cacheControl: "3600", upsert: true });

      if (error) {
        console.error("Upload error:", error.message, error);
        continue;
      }

      const { data: urlData, error: urlError } = supabase.storage
        .from("attachments")
        .getPublicUrl(filePath);

      if (urlError) {
        console.error("Get public URL error:", urlError);
        continue;
      }

      if (urlData.publicUrl) {
        uploadedUrls.push(urlData.publicUrl);
      }
    }

    console.log("Uploaded URLs:", uploadedUrls);
    return uploadedUrls; // <-- Add this!
  };

  const onSubmit = async (data: EmailFormData) => {
    try {
      setLoading(true);
      const uploadedUrls = await uploadAttachments();

      const emailData = {
        ...data,
        attachments: uploadedUrls,
      };

      onSend?.(emailData);
      setAttachments([]);
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 w-full max-w-full"
      >
        <FormField
          control={control}
          name="to"
          render={({ field }) => (
            <FormItem>
              <FormLabel>To</FormLabel>
              <FormControl>
                <Input
                  placeholder="recipient1@example.com, recipient2@example.com"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subject</FormLabel>
              <FormControl>
                <Input placeholder="Email subject" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="body"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Message</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Email body"
                  rows={8}
                  className="h-50"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Attachments */}
        <FormField
          control={control}
          name="attachments"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>Attachments</FormLabel>
              <FormControl>
                <Input
                  type="file"
                  multiple
                  onChange={(e) => {
                    handleFileChange(e);
                  }}
                  className="cursor-pointer mt-2"
                />
              </FormControl>
              <FormMessage>{fieldState?.error?.message}</FormMessage>
              {attachments.length > 0 && (
                <ul className="mt-2 text-sm dark:text-gray-300">
                  {attachments.map((file) => (
                    <li key={file.name}>📎 {file.name}</li>
                  ))}
                </ul>
              )}
            </FormItem>
          )}
        />

        <div className="flex justify-end mt-4">
          <Button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-emerald-500 to-green-500 text-white w-full text-lg cursor-pointer"
          >
            {loading ? "Sending..." : "Send Gmail"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

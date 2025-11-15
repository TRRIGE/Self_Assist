import { useMemo, useState } from "react";
import {
  Calendar,
  Download,
  Eye,
  Mail,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { format } from "date-fns";
import { Email } from "@/generated/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteEmail } from "@/actions/emails";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

type EmailListProps = {
  emails: Email[];
  onDelete: (id: string) => void;
};

export const EmailList = ({ emails, onDelete }: EmailListProps) => {
  const [search, setSearch] = useState("");

  const filteredEmails = useMemo(() => {
    if (!search) return emails;
    return emails.filter(
      (email) =>
        email.subject.toLowerCase().includes(search.toLowerCase()) ||
        email.body.toLowerCase().includes(search.toLowerCase()) ||
        email.to.toLowerCase().includes(search.toLowerCase()),
    );
  }, [emails, search]);

  return (
    <div className="space-y-4">
      <div className="mb-4 w-full max-w-xl">
        <div className="relative">
          <input
            type="text"
            placeholder="Search gmails..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-border focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        </div>
      </div>

      {filteredEmails.length === 0 ? (
        <div className="text-center text-muted-foreground py-8">
          <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm">No emails shared.</p>
        </div>
      ) : (
        filteredEmails.map((email) => (
          <EmailCard key={email.id} email={email} onDelete={onDelete} />
        ))
      )}
    </div>
  );
};

export function EmailCard({
  email,
  onDelete,
}: {
  email: any;
  onDelete: (id: string) => void;
}) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteEmail(email.id);
      onDelete(email.id);
      setDeleteDialogOpen(false);
    } catch (err) {
      console.error("Failed to delete email:", err);
    }
  };

  return (
    <Card className="relative transition-shadow shadow-sm hover:shadow-md rounded-xl border border-border">
      <CardContent className="space-y-3">
        <div className="absolute top-5 right-5 flex gap-2">
          <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="cursor-pointer hover:bg-emerald-50"
              >
                <Eye className="h-4 w-4 text-blue-500" />
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[600px] overflow-y-auto p-6">
              <DialogHeader>
                <DialogTitle className="text-lg font-semibold dark:text-white">
                  {email.subject}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 mt-3 dark:text-white">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-emerald-500" />
                  <Badge
                    variant="outline"
                    className="bg-emerald-50 dark:bg-black px-3 py-1 text-sm font-medium"
                  >
                    {email.to}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-5 w-5 text-emerald-500" />
                  {format(email.createdAt, "MMM d, yyyy 'at' h:mm a")}
                </div>

                <div className="rounded-md bg-muted/50 p-3">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {email.body}
                  </p>
                </div>

                {/* Attachments */}
                {email.attachments && email.attachments.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Attachments</h4>
                    <ul className="flex flex-wrap gap-3">
                      {email.attachments.map((url: string, index: number) => {
                        const fileName =
                          url.split("/").pop() || `file-${index}`;
                        const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(
                          fileName,
                        );

                        return (
                          <li key={index} className="relative group w-20 h-20">
                            {isImage ? (
                              <>
                                <img
                                  src={url}
                                  alt={fileName}
                                  className="w-full h-full object-cover rounded border border-border"
                                />
                                <a
                                  href={url}
                                  download={fileName}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 rounded transition-opacity"
                                >
                                  <Download className="h-5 w-5 text-white" />
                                </a>
                              </>
                            ) : (
                              <a
                                href={url}
                                download={fileName}
                                className="w-20 h-20 border border-border rounded flex items-center justify-center text-xs text-center text-foreground hover:bg-gray-100"
                              >
                                {fileName}
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          {/* Delete Button */}
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="cursor-pointer hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[450px] p-6">
              <DialogHeader>
                <DialogTitle className="text-center text-xl font-semibold dark:text-white">
                  Delete Email
                </DialogTitle>
              </DialogHeader>

              <div className="mt-4 text-center dark:text-white text-base">
                Are you sure you want to delete this email?
                <span className="block mt-2 font-bold text-lg text-red-600">
                  {email.subject}
                </span>
              </div>

              <DialogFooter className="flex justify-center gap-4 mt-6">
                <DialogClose asChild>
                  <Button
                    variant="outline"
                    className="px-6 py-2 cursor-pointer"
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  className="px-6 py-2 cursor-pointer"
                  onClick={handleDelete}
                >
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Email Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
          <div className="flex-1 space-y-1">
            <h3 className="text-lg md:text-xl font-semibold text-foreground mb-3">
              {email.subject}
            </h3>
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Users className="h-5 w-5 text-emerald-500" />
                <Badge
                  variant="outline"
                  className="font-medium px-3 py-2 bg-emerald-50 rounded-2xl text-foreground/80 text-xs dark:bg-black"
                >
                  {email.to}
                </Badge>
              </div>

              <div className="hidden sm:block text-muted-foreground">•</div>

              <div className="flex items-center gap-1">
                <Calendar className="h-5 w-5 text-emerald-500" />
                <span>
                  {format(email.createdAt, "MMM d, yyyy 'at' h:mm a")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

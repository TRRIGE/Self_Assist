"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { CreateTaskForm } from "./createtaskForm";
import { Button } from "../ui/button";
import { Pencil, Trash2, TrashIcon } from "lucide-react";
import { UpdateTaskForm } from "./updatetaskForm";
import { deleteTask } from "@/actions/task";

export function AddTaskButton({ users }: { users: any }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="mb-3 bg-gradient-to-r from-emerald-500 to-green-500 text-white cursor-pointer text-sm font-medium rounded-md px-4 py-2 hover:opacity-90 transition"
        >
          Add Task
        </button>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader>
          <DialogTitle>Add Task</DialogTitle>
          <DialogDescription>Add Task Function Description</DialogDescription>
        </DialogHeader>

        <CreateTaskForm open={open} setOpen={setOpen} users={users} />
      </DialogContent>
    </Dialog>
  );
}

interface UpdateTaskButtonProps {
  taskId: string;
  taskData: any;
}

export function UpdateTaskButton({ taskId, taskData }: UpdateTaskButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="hover:bg-green-50 cursor-pointer"
        >
          <Pencil className="h-4 w-4 text-green-500" />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader>
          <DialogTitle>Update Task</DialogTitle>
          <DialogDescription>
            Update Task Function Description
          </DialogDescription>
        </DialogHeader>

        <UpdateTaskForm
          open={open}
          setOpen={setOpen}
          taskId={taskId}
          taskData={taskData}
        />
      </DialogContent>
    </Dialog>
  );
}

interface DeleteTaskButtonProps {
  taskId: string;
  taskTitle: string;
}

export function DeleteTaskButton({ taskId, taskTitle }: DeleteTaskButtonProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteTask(taskId);
      setOpen(false);
    } catch (error) {
      console.error("Failed to delete task:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="hover:bg-red-50 cursor-pointer"
        >
          <Trash2 className="h-5 w-5 text-red-500" />
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="text-center">Delete Task</DialogTitle>
        </DialogHeader>

        <div className="grid gap-1 py-1">
          <p className="text-center overflow-hidden max-h-32">
            Are you sure you want to delete the task:
            <b className="font-bold text-lg text-red-600"> {taskTitle}?</b>
          </p>
        </div>

        <DialogFooter className="flex justify-between mt-4">
          <div className="flex justify-end space-x-2 mt-4">
            <DialogClose asChild>
              <Button className="cursor-pointer">Cancel</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={loading}
              onClick={handleDelete}
              className="cursor-pointer"
            >
              {loading ? "Deleting..." : "Delete Task"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

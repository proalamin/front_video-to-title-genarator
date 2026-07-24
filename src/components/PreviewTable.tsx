"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type PreviewRow = {
  file_id: string;
  original_name: string;
  suggested_title: string;
};

type Props = {
  rows: PreviewRow[];
  onChange: (file_id: string, title: string) => void;
  onRemove?: (file_id: string) => void;
};

export function PreviewTable({ rows, onChange, onRemove }: Props) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No videos yet. Drop some files above to get started.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[40%]">Original filename</TableHead>
          <TableHead>Suggested title</TableHead>
          {onRemove ? <TableHead className="w-[80px]"></TableHead> : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.file_id}>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {r.original_name}
            </TableCell>
            <TableCell>
              <Input
                value={r.suggested_title}
                onChange={(e) => onChange(r.file_id, e.target.value)}
                placeholder="Untitled Short Video"
                className="h-8"
              />
            </TableCell>
            {onRemove ? (
              <TableCell>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onRemove(r.file_id)}
                  aria-label="Remove"
                >
                  ✕
                </Button>
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

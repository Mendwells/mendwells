import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const sampleTickets = [
  {
    code: "MW-261225-0001",
    customer: "สมชาย ใจดี",
    device: "Honda Click 125i",
    status: "กำลังซ่อม",
    total: "1,250.00",
  },
  {
    code: "MW-261225-0002",
    customer: "สมหญิง รักเรียน",
    device: "iPhone 14 Pro",
    status: "รออนุมัติ",
    total: "3,400.00",
  },
  {
    code: "MW-261225-0003",
    customer: "วิชัย มั่นคง",
    device: "MacBook Air M2",
    status: "ซ่อมเสร็จแล้ว",
    total: "4,850.00",
  },
] as const;

export default function UiTestPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 px-4 py-6">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold">ทดสอบ UI Kit (shadcn/ui)</h1>
        <p className="text-sm text-muted-foreground">
          หน้าทดสอบปุ่ม ฟอร์ม และตารางสำหรับ Issue #17 (รองรับหน้าจอมือถือ 360 px)
        </p>
      </header>

      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="text-base font-medium">ฟอร์มและปุ่ม</h2>
        <form className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-full min-w-0 flex-1 space-y-1.5">
            <Label htmlFor="ticket-query">รหัสใบรับซ่อมหรือเบอร์โทรลูกค้า</Label>
            <Input
              id="ticket-query"
              name="query"
              type="text"
              placeholder="เช่น MW-261225-0001 หรือ 081-234-5678"
            />
          </div>
          <Button type="submit" className="w-full sm:w-auto">
            <Search />
            ค้นหาใบรับซ่อม
          </Button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-medium">ตารางตัวอย่างใบรับซ่อม</h2>
        <div className="w-full overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>รหัสใบซ่อม</TableHead>
                <TableHead>ลูกค้า</TableHead>
                <TableHead>อุปกรณ์</TableHead>
                <TableHead>สถานะ</TableHead>
                <TableHead className="text-right">ยอดรวม (บาท)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sampleTickets.map((ticket) => (
                <TableRow key={ticket.code}>
                  <TableCell className="font-medium">{ticket.code}</TableCell>
                  <TableCell>{ticket.customer}</TableCell>
                  <TableCell>{ticket.device}</TableCell>
                  <TableCell>{ticket.status}</TableCell>
                  <TableCell className="text-right">{ticket.total}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  );
}

// /tools/wishlist — รายการตามหา (owner, 13 Dec 2026).
//
// Planned with the owner: star an item anywhere, see which map to go to. First
// version answers only "which map"; amounts needed, crafted items broken into
// materials and "changed by the patch" marks wait for the numbers. Keep going
// if, four weeks after release, 200 people a week star something (wish_add +
// wish_add_nodrop) and 3 in 10 of them open the list again on another day
// (wish_return); stop if both miss.

import './page.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import AdSlot from '@/components/AdSlot';
import WishBoard from '@/components/WishBoard';

export const metadata: Metadata = {
  title: 'รายการตามหา Ragnarok Zero — เลือกของหลายชิ้น ดูว่าไปแมพไหนได้ครบ',
  description:
    'กดดาวการ์ด อุปกรณ์ วัตถุดิบ หรือคอสตูมที่กำลังตามหาใน Ragnarok Zero Global แล้วดูว่าแมพไหนได้หลายชิ้นพร้อมกัน ต้องตีมอนตัวไหน อัตราดรอปเท่าไร และมีกี่ตัวบนแมพ ไม่ต้องสมัครสมาชิก',
};

export default function WishlistPage() {
  return (
    <main className="shell">
      <nav className="crumbs" aria-label="ตำแหน่งหน้า">
        <Link href="/">หน้าแรก</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <Link href="/tools/leveling-spots">เครื่องมือ</Link><span className="crumbs__sep" aria-hidden="true">›</span>
        <span className="crumbs__here">รายการตามหา</span>
      </nav>
      <PageHeader title="★ รายการตามหา" lead="ของที่คุณกดดาวไว้ กับแมพที่ควรไป" />
      <WishBoard />
      <AdSlot slot="inline" />
      <section className="card" style={{ marginTop: 20 }}>
        <h2 className="section-title" style={{ marginTop: 0 }}>รายการนี้ทำงานยังไง</h2>
        <ul className="wb__how">
          <li>แมพที่ได้ของหลายชิ้นที่สุดขึ้นก่อน ถ้าได้เท่ากัน ดูจากอัตราดรอป × จำนวนมอนบนแมพ</li>
          <li>แมพที่มีมอนน้อยจนได้ชิ้นนั้นไม่ถึง 5% ของแมพที่ดีที่สุด ไม่นับว่าได้ชิ้นนั้น</li>
          <li>แมพที่ดีที่สุดของแต่ละชิ้น คือแมพที่ล้าง 1 รอบแล้วได้ชิ้นนั้นเฉลี่ยมากที่สุด ไม่ใช่แค่อัตราดรอปสูงสุด</li>
          <li>แมพที่ยังไม่เปิดไม่ถูกแนะนำ และไม่ได้ดูว่าตัวละครคุณตีไหวไหม เช็กเลเวลมอนก่อนไป</li>
          <li><strong>รายการอยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น</strong> เปลี่ยนเครื่องหรือล้างข้อมูลเบราว์เซอร์แล้วรายการจะหาย</li>
        </ul>
      </section>
    </main>
  );
}

import { Link } from 'react-router-dom'

export default function Pending({ title }: { title: string }) {
  return (
    <>
      <h1 className="mb-4 text-[clamp(30px,4vw,44px)]">{title}</h1>
      <p className="max-w-[60ch] text-[17px] leading-loose text-muted-foreground">
        لا توجد صفحة بهذا العنوان. <Link to="/" className="font-semibold text-measure underline underline-offset-4">ارجع إلى لوحة التعلّم</Link>.
      </p>
    </>
  )
}

export default function Pending({ title }: { title: string }) {
  return (
    <>
      <h1 className="mb-4 text-[clamp(30px,4vw,44px)]">{title}</h1>
      <p className="max-w-[60ch] text-[17px] leading-loose text-muted-foreground">
        هذه الصفحة تُنقل الآن إلى الواجهة الجديدة. إلى أن تكتمل، استخدم نسخة Streamlit من ميزان.
      </p>
    </>
  )
}

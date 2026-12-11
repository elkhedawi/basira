export const metadata = { title: "بدون اتصال" };

export default function OfflinePage() {
  return (
    <div className="wrap max-w-xl py-20 text-center">
      <h1 className="font-kufi text-2xl font-bold">لا يوجد اتصال بالإنترنت</h1>
      <p className="muted mt-3 text-sm">
        بَصيرة تعمل كتطبيق مثبَّت، ويمكنك قراءة الصفحات التي زرتها سابقًا. الصفحات الجديدة تحتاج اتصالًا.
      </p>
    </div>
  );
}

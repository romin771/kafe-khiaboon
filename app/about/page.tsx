import Navbar from '@/components/Navbar'

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-black">
      <Navbar />
      <div className="px-6 md:px-16 pt-12 pb-24 max-w-2xl mx-auto">

        {/* ── About ── */}
        <section className="mb-16" dir="rtl">
          <h1 className="text-white text-2xl font-bold mb-8 text-right tracking-tight">
            کف خیابون
          </h1>
          <div className="space-y-6 text-zinc-300 text-base leading-[2.2] text-right">
            <p>
              وقتی که جمهوری اسلامی اینترنت را برای بیش از ۴۵ روز بر روی مردم ایران قطع کرده، دسترسی آزاد به اطلاعات تقریباً از بین رفته و تنها صداهایی که بیشتر شنیده می‌شوند، روایت‌های پروپوگاندا و سیمکارت سفیداس. در این شرایط، تنها تعداد کمی از افراد با سختی زیاد به اینترنت دسترسی دارند.
            </p>
            <p>
              من در این مدت با چند نفر از دوستانم در داخل ایران در تماس بوده‌ام و گاهی بخشی از صحبت‌ها و نظرات آن‌ها را در شبکه‌های اجتماعی‌ام به اشتراک می‌گذاشتم. این کار باعث شد افراد زیادی از من بپرسند که واقعاً در ایران چه خبر است و مردم چه فکری می‌کنند؛ چون آنچه در رسانه‌ها و روایت‌های رسمی دیده می‌شود، لزوماً بازتاب‌دهنده واقعیت خیابان‌ها نیست.
            </p>
            <p>
              به همین دلیل تصمیم گرفتم این پیام‌ها را در یک جا جمع‌آوری کنم.
              <br />
              کف خیابون، فضایی است برای شنیدن صداهای واقعی از داخل ایران، برای کسانی که می‌خواهند بدانند در دل خیابان‌های تهران و شهرهای دیگر، مردم چه می‌بینند، چه احساس می‌کنند و چه می‌گویند.
            </p>
          </div>
        </section>

        <div className="border-t border-zinc-800 mb-16" />

        {/* ── How it works ── */}
        <section dir="rtl">
          <h2 className="text-white text-xl font-bold mb-8 text-right tracking-tight">
            چطور کار می‌کند؟
          </h2>
          <div className="space-y-6 text-zinc-300 text-base leading-[2.2] text-right">
            <p>
              این وبسایت از دو نوع محتوا تشکیل شده است:
            </p>
            <ol className="space-y-2 list-none">
              <li className="flex gap-3 justify-end">
                <span>نظرات و پیام‌های افراد داخل ایران</span>
                <span className="text-zinc-500 flex-none">۱)</span>
              </li>
              <li className="flex gap-3 justify-end">
                <span>رخدادها و اتفاقاتی که از طریق افراد داخل ایران به خارج از کشور منتقل می‌شود</span>
                <span className="text-zinc-500 flex-none">۲)</span>
              </li>
            </ol>
            <p>
              این محتواها توسط من جمع‌آوری می‌شوند، اما هر کسی که به اطلاعات یا تصاویری از داخل ایران دسترسی دارد، می‌تواند بدون نیاز به ثبت‌نام آن‌ها را آپلود کند.
            </p>
            <p>
              این تصاویر و اطلاعات می‌توانند به زبان‌های مختلف ترجمه شوند تا افراد بیشتری در جریان قرار بگیرند. برخی از این پست‌ها به زبان انگلیسی ترجمه می‌شوند و امکان اشتراک‌گذاری آن‌ها با دیگران یا در شبکه‌های اجتماعی وجود دارد.
            </p>
          </div>
        </section>

      </div>
    </main>
  )
}

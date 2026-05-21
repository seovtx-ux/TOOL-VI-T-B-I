import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Sparkles, Copy, Loader2, Settings2, Check, AlertCircle } from 'lucide-react';

export default function App() {
  const [keyword, setKeyword] = useState('');
  const [articleType, setArticleType] = useState('category');
  const [tone, setTone] = useState('Chuyên nghiệp, cung cấp nhiều thông tin giá trị');
  const [length, setLength] = useState('medium');
  const [article, setArticle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    setIsLoading(true);
    setArticle('');
    setError('');
    
    try {
      const response = await fetch('/api/generate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keyword, tone, length, articleType }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server error occurred.');
      }

      setArticle(data.article);
    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra. Hãy thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!article) return;
    navigator.clipboard.writeText(article);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm shadow-indigo-200">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">SEO Writer AI</h1>
            <p className="text-xs font-medium text-slate-500">Tự động viết bài chuẩn SEO một chạm</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 flex flex-col md:flex-row gap-8 items-start">
        {/* Left Column: Form */}
        <div className="w-full md:w-1/3 shrink-0 flex flex-col gap-6 sticky top-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold mb-1">Tạo bài viết mới</h2>
            <p className="text-sm text-slate-500 mb-6">Chỉ cần nhập từ khóa, AI sẽ lo phần còn lại.</p>

            <form onSubmit={handleGenerate} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="keyword" className="text-sm font-medium text-slate-700">Từ khóa chính <span className="text-red-500">*</span></label>
                <input
                  id="keyword"
                  type="text"
                  placeholder="VD: Cách trồng dâu tây tại nhà"
                  required
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <button 
                  type="button" 
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  <Settings2 className="w-4 h-4" />
                  Cài đặt nâng cao
                </button>
              </div>

              {showAdvanced && (
                <div className="flex flex-col gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 animate-in fade-in slide-in-from-top-2">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Loại bài viết</label>
                    <select
                      value={articleType}
                      onChange={(e) => setArticleType(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
                    >
                      <option value="category">Mô tả danh mục sản phẩm</option>
                      <option value="product">Mô tả chi tiết sản phẩm</option>
                      <option value="blog">Bài viết Blog/Tin tức</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Giọng văn</label>
                    <select
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
                    >
                      <option value="Chuyên nghiệp, cung cấp nhiều thông tin giá trị">Chuyên nghiệp, cung cấp giá trị</option>
                      <option value="Thân thiện, gần gũi, như một người bạn chia sẻ">Thân thiện, gần gũi</option>
                      <option value="Thuyết phục, nhấn mạnh lợi ích, bán hàng">Thuyết phục, thiên hướng Sales</option>
                      <option value="Hài hước, giải trí, thu hút gen Z">Hài hước, giải trí</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Độ dài</label>
                    <select
                      value={length}
                      onChange={(e) => setLength(e.target.value)}
                      className="px-3 py-2 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none cursor-pointer"
                    >
                      <option value="short">Ngắn gọn (~500 từ)</option>
                      <option value="medium">Vừa phải (~1000 - 1500 từ)</option>
                      <option value="long">Chuyên sâu (&gt;2000 từ)</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !keyword.trim()}
                className="mt-2 w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-indigo-200"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Đang viết bài...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Viết bài ngay
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="w-full md:w-2/3 flex flex-col items-center justify-center min-h-[400px]">
          {error && (
            <div className="w-full mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-800">
              <AlertCircle className="w-5 h-5 mt-0.5 shrink-0 text-red-600" />
              <div>
                <h3 className="text-sm font-semibold text-red-900">Lỗi tạo bài viết</h3>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {!article && !isLoading && !error && (
            <div className="flex flex-col items-center justify-center text-center p-8 max-w-sm">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">Chưa có nội dung</h3>
              <p className="text-sm text-slate-500">
                Nhập từ khóa bên trái và nhấn nút "Viết bài ngay" để trí tuệ nhân tạo bắt đầu sáng tạo nội dung chuẩn SEO cho bạn.
              </p>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center text-center p-8">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">AI đang phân tích và viết bài...</h3>
              <p className="text-sm text-slate-500 max-w-sm">
                Quá trình này có thể mất từ 10 - 30 giây tùy thuộc vào độ dài và độ khó của từ khóa. Vui lòng không đóng trang.
              </p>
            </div>
          )}

          {article && !isLoading && (
            <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-300">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium text-slate-700">Đã hoàn thành</span>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 bg-white hover:bg-slate-50 border border-slate-200 py-1.5 px-3 rounded-md transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-600" />
                      <span className="text-green-600">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Sao chép nội dung
                    </>
                  )}
                </button>
              </div>
              <div className="p-6 sm:p-8 overflow-x-auto">
                <article className="prose prose-slate max-w-none prose-headings:font-bold prose-h1:text-3xl prose-h2:text-2xl prose-h2:mt-10 prose-h2:pb-2 prose-h2:border-b prose-h2:border-slate-100 prose-a:text-indigo-600 hover:prose-a:text-indigo-500 prose-img:rounded-xl">
                  <ReactMarkdown>{article}</ReactMarkdown>
                </article>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

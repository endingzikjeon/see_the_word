import { useState } from 'react';
import { motion } from 'motion/react';
import { Mic, Mail, LogIn } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { useMeetingStore } from '../stores/meetingStore';
import { toast } from 'sonner';
import { authApi } from '../lib/api';

interface LoginPageProps {
  onSwitchToSignUp: () => void;
}

export function LoginPage({ onSwitchToSignUp }: LoginPageProps) {
  const { setUser } = useMeetingStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('token', res.access_token);
      setUser({ name: res.user.name, email: res.user.email, organization: res.user.organization });
    } catch (err: any) {
      toast.error(err.message ?? '로그인 실패');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const res = await authApi.login({ email: 'demo@accessible.kr', password: 'demo1234' });
      localStorage.setItem('token', res.access_token);
      setUser({ name: res.user.name, email: res.user.email, organization: res.user.organization });
    } catch {
      toast.error('데모 계정이 없습니다. 먼저 회원가입 해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 shadow-xl">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4"
            >
              <Mic className="w-8 h-8 text-primary-foreground" />
            </motion.div>
            <h1 className="text-2xl font-bold mb-2">실시간 회의 자막</h1>
            <p className="text-sm text-muted-foreground">
              청각장애인을 위한 화자 분리 시각화 시스템
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                이메일
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                비밀번호
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="비밀번호 입력"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              <LogIn className="w-4 h-4 mr-2" />
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>

          <div className="text-center mb-6">
            <p className="text-sm text-muted-foreground">
              계정이 없으신가요?{' '}
              <button
                type="button"
                onClick={onSwitchToSignUp}
                className="text-primary hover:underline font-medium"
              >
                회원가입
              </button>
            </p>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">또는</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full mt-6"
            onClick={handleDemoLogin}
            disabled={loading}
          >
            데모 계정으로 체험하기
          </Button>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          접근성 친화적 UI · 실시간 화자 구분 · 회의록 자동 생성
        </p>
      </motion.div>
    </div>
  );
}
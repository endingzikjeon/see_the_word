import { useState } from 'react';
import { motion } from 'motion/react';
import { Mic, User, Mail, Building2, UserPlus, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { useMeetingStore } from '../stores/meetingStore';
import { toast } from 'sonner';
import { authApi } from '../lib/api';

interface SignUpPageProps {
  onBackToLogin: () => void;
}

export function SignUpPage({ onBackToLogin }: SignUpPageProps) {
  const { setUser } = useMeetingStore();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.signup(formData);
      localStorage.setItem('token', res.access_token);
      setUser({ name: res.user.name, email: res.user.email, organization: res.user.organization });
      toast.success('회원가입이 완료되었습니다!');
    } catch (err: any) {
      toast.error(err.message ?? '회원가입 실패');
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
            <h1 className="text-2xl font-bold mb-2">회원가입</h1>
            <p className="text-sm text-muted-foreground">
              청각장애인을 위한 화자 분리 시각화 시스템
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            className="mb-6 -mt-4"
            onClick={onBackToLogin}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            로그인으로 돌아가기
          </Button>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                이름
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="홍길동"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                이메일
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="organization" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                소속
              </Label>
              <Input
                id="organization"
                type="text"
                placeholder="회사명 또는 조직명"
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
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
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              <UserPlus className="w-4 h-4 mr-2" />
              {loading ? '가입 중...' : '회원가입'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground text-center">
              💡 가입 후 바로 실시간 회의 자막 서비스를 이용하실 수 있습니다.
            </p>
          </div>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          접근성 친화적 UI · 실시간 화자 구분 · 회의록 자동 생성
        </p>
      </motion.div>
    </div>
  );
}
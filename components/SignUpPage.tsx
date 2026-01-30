import { useState } from 'react';
import { motion } from 'motion/react';
import { Mic, User, Mail, Building2, UserPlus, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { toast } from 'sonner';

interface SignUpPageProps {
  onBackToLogin: () => void;
}

export function SignUpPage({ onBackToLogin }: SignUpPageProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.organization) {
      // 로컬스토리지에서 기존 사용자 목록 가져오기
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      
      // 이메일 중복 확인
      const existingUser = users.find((u: any) => u.email === formData.email);
      if (existingUser) {
        toast.error('이미 등록된 이메일입니다.');
        return;
      }
      
      // 로컬스토리지에 사용자 정보 저장
      localStorage.setItem('users', JSON.stringify([...users, formData]));
      
      // 성공 메시지 표시 후 로그인 페이지로 이동
      toast.success('회원가입이 완료되었습니다! 로그인해주세요.');
      
      // 로그인 페이지로 이동
      onBackToLogin();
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
          {/* Logo and Title */}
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

          {/* Back Button */}
          <Button
            type="button"
            variant="ghost"
            className="mb-6 -mt-4"
            onClick={onBackToLogin}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            로그인으로 돌아가기
          </Button>

          {/* Sign Up Form */}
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

            <Button type="submit" className="w-full" size="lg">
              <UserPlus className="w-4 h-4 mr-2" />
              회원가입
            </Button>
          </form>

          {/* Info */}
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground text-center">
              💡 가입 후 바로 실시간 회의 자막 서비스를 이용하실 수 있습니다.
            </p>
          </div>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          접근성 친화적 UI · 실시간 화자 구분 · 회의록 자동 생성
        </p>
      </motion.div>
    </div>
  );
}
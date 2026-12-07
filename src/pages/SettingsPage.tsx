import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import PageHeader from '../components/common/PageHeader';
import { useSettingsStore, type Company, type Notifications, type Profile } from '../stores/settingsStore';
import { IMAGE_TYPES, resizeImage } from '../utils/image';

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RULE = /^0\d{1,2}-?\d{3,4}-?\d{4}$/; // 02-123-4567, 010-1234-5678 등
const DESCRIPTION_MAX = 100;

/** 시스템 설정: 섹션마다 따로 저장함 */
export default function SettingsPage() {
  return (
    <section>
      <PageHeader title="Settings" />
      <ProfileSection />
      <CompanySection />
      <NotificationSection />
      <PasswordSection />
    </section>
  );
}

/* ---------- 공통 ---------- */

/** 왼쪽에 제목·설명, 오른쪽에 폼이 오는 한 줄 */
function SettingsRow({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
  return (
    <div className="settings-row">
      <div>
        <h2>{title}</h2>
        <p className="muted">{desc}</p>
      </div>
      <div>{children}</div>
    </div>
  );
}

/**
 * 저장 후 '저장됐어요' 문구를 2초간 보여줌.
 * clear()는 다시 저장을 누를 때 이전 문구를 지우는 용도 (실패했는데 성공 문구가 남아 있지 않게)
 */
function useSavedMessage() {
  const [message, setMessage] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const clear = () => {
    window.clearTimeout(timer.current);
    setMessage('');
  };
  const show = (text = '저장됐어요.') => {
    window.clearTimeout(timer.current);
    setMessage(text);
    timer.current = window.setTimeout(() => setMessage(''), 2000);
  };
  return [message, show, clear] as const;
}

/** 취소 · 저장 버튼 + 저장 완료 문구 */
function FormActions({ onCancel, saved }: { onCancel: () => void; saved: string }) {
  return (
    <div className="form-actions">
      {saved && <span className="saved">{saved}</span>}
      <button type="button" className="btn" onClick={onCancel}>
        취소
      </button>
      <button type="submit" className="btn-primary">
        저장
      </button>
    </div>
  );
}

/** 이미지 선택 + 미리보기 + 삭제 (프로필 사진, 회사 로고에서 사용) */
function ImageField(props: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  round?: boolean;
}) {
  const [error, setError] = useState('');

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) {
      setError('JPG, PNG, WEBP 파일만 올릴 수 있어요.');
      return;
    }
    try {
      props.onChange(await resizeImage(file, 200));
      setError('');
    } catch {
      setError('이미지를 읽을 수 없어요. 다른 파일을 골라 주세요.');
    }
  }

  return (
    <div className="field">
      <span>{props.label}</span>
      <div className="image-upload">
        <div className={`image-preview ${props.round ? 'round' : ''}`}>
          {props.value ? <img src={props.value} alt="" /> : <span className="thumb-empty">🖼</span>}
        </div>
        <div className="image-buttons">
          <label className="btn-sm">
            파일 선택
            <input type="file" accept={IMAGE_TYPES.join(',')} onChange={handleFile} hidden />
          </label>
          {props.value && (
            <button type="button" className="btn-sm danger" onClick={() => props.onChange(null)}>
              삭제
            </button>
          )}
        </div>
      </div>
      {error && <small className="error">{error}</small>}
    </div>
  );
}

/* ---------- 관리자 프로필 ---------- */

function ProfileSection() {
  const { profile, updateProfile } = useSettingsStore();
  const [form, setForm] = useState<Profile>(profile);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [saved, showSaved, clearSaved] = useSavedMessage();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    clearSaved();
    const found = {
      name: form.name.trim() ? undefined : '이름을 입력해 주세요.',
      email: EMAIL_RULE.test(form.email.trim()) ? undefined : '이메일 형식이 올바르지 않아요.',
    };
    setErrors(found);
    if (found.name || found.email) return;
    updateProfile({ ...form, name: form.name.trim(), email: form.email.trim() });
    showSaved();
  }

  return (
    <SettingsRow title="관리자 프로필" desc="헤더 오른쪽에 표시되는 정보예요.">
      <form className="form" onSubmit={handleSubmit} noValidate>
        <ImageField
          label="프로필 사진"
          round
          value={form.photo}
          onChange={(photo) => setForm({ ...form, photo })}
        />
        <div className="field-row">
          <label className="field">
            <span>이름</span>
            <input
              className={`input ${errors.name ? 'invalid' : ''}`}
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: undefined });
              }}
            />
            {errors.name && <small className="error">{errors.name}</small>}
          </label>
          <label className="field">
            <span>이메일</span>
            <input
              className={`input ${errors.email ? 'invalid' : ''}`}
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                setErrors({ ...errors, email: undefined });
              }}
            />
            {errors.email && <small className="error">{errors.email}</small>}
          </label>
        </div>
        <FormActions
          saved={saved}
          onCancel={() => {
            setForm(profile); // 마지막으로 저장한 값으로 되돌림
            setErrors({});
          }}
        />
      </form>
    </SettingsRow>
  );
}

/* ---------- 회사 정보 ---------- */

function CompanySection() {
  const { company, updateCompany } = useSettingsStore();
  const [form, setForm] = useState<Company>(company);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; description?: string }>({});
  const [saved, showSaved, clearSaved] = useSavedMessage();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    clearSaved();
    const name = form.name.trim();
    const phone = form.phone.trim();
    const found = {
      name: !name ? '회사명을 입력해 주세요.' : name.length > 30 ? '회사명은 30자까지 쓸 수 있어요.' : undefined,
      phone: phone && !PHONE_RULE.test(phone) ? '전화번호 형식이 올바르지 않아요. 예: 02-123-4567' : undefined,
      description:
        form.description.length > DESCRIPTION_MAX ? `소개는 ${DESCRIPTION_MAX}자까지 쓸 수 있어요.` : undefined,
    };
    setErrors(found);
    if (found.name || found.phone || found.description) return;
    updateCompany({ ...form, name, phone });
    showSaved();
  }

  return (
    <SettingsRow title="회사 정보" desc="회사명과 로고는 헤더 왼쪽에 표시돼요.">
      <form className="form" onSubmit={handleSubmit} noValidate>
        <ImageField label="회사 로고" value={form.logo} onChange={(logo) => setForm({ ...form, logo })} />
        <div className="field-row">
          <label className="field">
            <span>회사명</span>
            <input
              className={`input ${errors.name ? 'invalid' : ''}`}
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                setErrors({ ...errors, name: undefined });
              }}
            />
            {errors.name && <small className="error">{errors.name}</small>}
          </label>
          <label className="field">
            <span>연락처 (선택)</span>
            <input
              className={`input ${errors.phone ? 'invalid' : ''}`}
              value={form.phone}
              onChange={(e) => {
                setForm({ ...form, phone: e.target.value });
                setErrors({ ...errors, phone: undefined });
              }}
              placeholder="02-123-4567"
            />
            {errors.phone && <small className="error">{errors.phone}</small>}
          </label>
        </div>
        <label className="field">
          <span>
            회사 소개 (선택){' '}
            <em className={form.description.length > DESCRIPTION_MAX ? 'over' : ''}>
              {form.description.length}/{DESCRIPTION_MAX}
            </em>
          </span>
          <textarea
            className={`input textarea ${errors.description ? 'invalid' : ''}`}
            value={form.description}
            onChange={(e) => {
              setForm({ ...form, description: e.target.value });
              setErrors({ ...errors, description: undefined });
            }}
            rows={3}
          />
          {errors.description && <small className="error">{errors.description}</small>}
        </label>
        <FormActions
          saved={saved}
          onCancel={() => {
            setForm(company);
            setErrors({});
          }}
        />
      </form>
    </SettingsRow>
  );
}

/* ---------- 알림 설정 ---------- */

const NOTIFICATION_ITEMS: { key: keyof Notifications; label: string; desc: string }[] = [
  { key: 'newOrder', label: '처리 대기 주문', desc: '결제 전 상태로 남아 있는 주문' },
  { key: 'newUser', label: '신규 가입', desc: '오늘 가입한 사용자' },
  { key: 'lowStock', label: '재고 부족', desc: '재고가 5개 이하인 상품' },
];

function NotificationSection() {
  const { notifications, updateNotifications } = useSettingsStore();
  const [form, setForm] = useState<Notifications>(notifications);
  const [saved, showSaved, clearSaved] = useSavedMessage();

  return (
    <SettingsRow title="알림 설정" desc="켜 둔 항목이 헤더의 알림 아이콘 숫자에 포함돼요.">
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          clearSaved();
          updateNotifications(form);
          showSaved();
        }}
      >
        {NOTIFICATION_ITEMS.map((item) => (
          <label key={item.key} className="toggle-row">
            <div>
              <p>{item.label}</p>
              <p className="muted">{item.desc}</p>
            </div>
            <input
              type="checkbox"
              className="toggle"
              checked={form[item.key]}
              onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
            />
          </label>
        ))}
        <FormActions saved={saved} onCancel={() => setForm(notifications)} />
      </form>
    </SettingsRow>
  );
}

/* ---------- 비밀번호 변경 ---------- */

type PasswordForm = { current: string; next: string; confirm: string };
const EMPTY_PASSWORD: PasswordForm = { current: '', next: '', confirm: '' };

function PasswordSection() {
  const changePassword = useSettingsStore((s) => s.changePassword);
  const [form, setForm] = useState<PasswordForm>(EMPTY_PASSWORD);
  const [errors, setErrors] = useState<Partial<PasswordForm>>({});
  const [saved, showSaved, clearSaved] = useSavedMessage();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    clearSaved();
    const found: Partial<PasswordForm> = {};

    if (!form.current) found.current = '현재 비밀번호를 입력해 주세요.';

    if (form.next.length < 8) found.next = '8자 이상 입력해 주세요.';
    else if (!/[A-Za-z]/.test(form.next) || !/\d/.test(form.next))
      found.next = '영문과 숫자를 함께 넣어 주세요.';
    else if (form.next === form.current) found.next = '현재 비밀번호와 다른 비밀번호를 입력해 주세요.';

    if (form.confirm !== form.next) found.confirm = '새 비밀번호와 일치하지 않아요.';

    if (Object.keys(found).length === 0) {
      // 형식 검사를 통과하면 현재 비밀번호가 맞는지 확인
      const fail = changePassword(form.current, form.next);
      if (fail) found.current = fail;
    }

    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setForm(EMPTY_PASSWORD);
    showSaved('비밀번호가 변경됐어요.');
  }

  const field = (key: keyof PasswordForm, label: string) => (
    <label className="field">
      <span>{label}</span>
      <input
        type="password"
        className={`input ${errors[key] ? 'invalid' : ''}`}
        value={form[key]}
        onChange={(e) => {
          setForm({ ...form, [key]: e.target.value });
          setErrors({ ...errors, [key]: undefined });
        }}
        autoComplete={key === 'current' ? 'current-password' : 'new-password'}
      />
      {errors[key] && <small className="error">{errors[key]}</small>}
    </label>
  );

  return (
    <SettingsRow title="비밀번호 변경" desc="8자 이상, 영문과 숫자를 함께 사용해요. (데모 초기값: admin1234)">
      <form className="form" onSubmit={handleSubmit} noValidate>
        {field('current', '현재 비밀번호')}
        <div className="field-row">
          {field('next', '새 비밀번호')}
          {field('confirm', '새 비밀번호 확인')}
        </div>
        <FormActions
          saved={saved}
          onCancel={() => {
            setForm(EMPTY_PASSWORD);
            setErrors({});
          }}
        />
      </form>
    </SettingsRow>
  );
}

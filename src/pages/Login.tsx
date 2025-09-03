import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-hot-toast';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { loginAsync, clearError } from '../store/slices/userSlice';
import { clearLocalStorage, getLocalStorageInfo } from '../utils/debug';
import { debugUserInfo, setTestUserInfo } from '../utils/userDebug';

// 定义表单数据类型
interface LoginFormData {
  email: string;
  password: string;
}

// 定义验证模式
const schema = yup.object({
  email: yup
    .string()
    .email('请输入正确的邮箱格式')
    .required('邮箱不能为空'),
  password: yup
    .string()
    .min(6, '密码至少需要6位')
    .required('密码不能为空'),
}).required();

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { loading, error, isAuthenticated, user } = useAppSelector((state) => state.user);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(schema),
  });

  // 如果已登录，根据用户角色跳转到对应页面
  useEffect(() => {
    if (isAuthenticated && user) {
      const defaultPath = user.role === 'admin' ? '/admin/dashboard' : '/user/profile';
      const from = (location.state as any)?.from?.pathname;
      navigate(from || defaultPath, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location]);

  // 清除错误信息
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const onSubmit = async (data: LoginFormData) => {
    console.log('🔍 登录表单提交数据:', {
      email: data.email,
      password: data.password ? '***' : 'undefined',
      emailLength: data.email?.length,
      passwordLength: data.password?.length,
      emailType: typeof data.email,
      passwordType: typeof data.password,
      emailTrimmed: data.email?.trim(),
      passwordTrimmed: data.password?.trim(),
      emailTrimmedLength: data.email?.trim()?.length,
      passwordTrimmedLength: data.password?.trim()?.length
    });
    
    try {
      await dispatch(loginAsync({ 
        username: data.email, 
        password: data.password 
      })).unwrap();
      
      toast.success('登录成功');
    } catch (err) {
      console.error('❌ 登录失败:', err);
      // 错误已经在 Redux 中处理，这里不需要额外处理
    }
  };

  const handleClearStorage = () => {
    clearLocalStorage();
    toast.success('本地存储已清除，请刷新页面');
  };

  const handleCheckStorage = () => {
    getLocalStorageInfo();
    debugUserInfo();
  };

  return (
    <div style={{ maxWidth: 360, margin: '80px auto', padding: 24, border: '1px solid #eee', borderRadius: 8 }}>
      <h2 style={{ marginBottom: 16 }}>登录</h2>
      
      {/* 调试按钮 */}
      <div style={{ marginBottom: 16, padding: 12, backgroundColor: '#f5f5f5', borderRadius: 4 }}>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>调试工具：</div>
        <button 
          type="button" 
          onClick={handleCheckStorage}
          style={{ 
            marginRight: 8, 
            padding: '4px 8px', 
            fontSize: 12,
            backgroundColor: '#1890ff',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer'
          }}
        >
          检查存储
        </button>
                 <button 
           type="button" 
           onClick={handleClearStorage}
           style={{ 
             marginRight: 8,
             padding: '4px 8px', 
             fontSize: 12,
             backgroundColor: '#ff4d4f',
             color: 'white',
             border: 'none',
             borderRadius: 4,
             cursor: 'pointer'
           }}
         >
           清除存储
         </button>
         <button 
           type="button" 
           onClick={setTestUserInfo}
           style={{ 
             padding: '4px 8px', 
             fontSize: 12,
             backgroundColor: '#52c41a',
             color: 'white',
             border: 'none',
             borderRadius: 4,
             cursor: 'pointer'
           }}
         >
           设置测试用户
         </button>
      </div>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>邮箱</label>
          <input
            type="email"
            {...register('email')}
            placeholder="you@example.com"
            style={{ 
              width: '100%', 
              padding: 8,
              border: errors.email ? '1px solid #ff4d4f' : '1px solid #d9d9d9',
              borderRadius: 4
            }}
            disabled={loading}
          />
          {errors.email && (
            <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
              {errors.email.message}
            </div>
          )}
        </div>
        
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', marginBottom: 6 }}>密码</label>
          <input
            type="password"
            {...register('password')}
            placeholder="至少 6 位"
            style={{ 
              width: '100%', 
              padding: 8,
              border: errors.password ? '1px solid #ff4d4f' : '1px solid #d9d9d9',
              borderRadius: 4
            }}
            disabled={loading}
          />
          {errors.password && (
            <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
              {errors.password.message}
            </div>
          )}
        </div>
        
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px 12px',
            background: loading ? '#999' : '#1677ff',
            color: '#fff',
            border: 0,
            borderRadius: 4,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? '登录中…' : '登录'}
        </button>
      </form>
      
      <div style={{ marginTop: 16, fontSize: 12, color: '#666' }}>
        <p>测试账号：</p>
        <p>普通用户：test@example.com / 123456</p>
        <p>管理员：admin@example.com / 123456</p>
      </div>
    </div>
  );
};

export default Login;



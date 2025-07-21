import localeLogin from '@/views/login/locale/zh-CN';
import localeArCode from '@/components/ar-qr-code/locale/zh-CN';

import localePassword from '@/components/password/locale/zh-CN';

import localeSettings from './zh-CN/settings';
import localeSearch from './zh-CN/search';

export default {
  'system.title': '知识库应用平台',
  'menu.agent': '代理商',
  'menu.agent.level': '代理商等级',
  'menu.agent.management': '代理商管理',
  'menu.agent.recharge': '代理商充值',
  'menu.deal': '交易管理',
  'menu.deal.list': '交易列表',
  'menu.deal.approval': '交易审批',
  'menu.user.manage': '人员管理',
  'menu.customer.manage': '客户管理',
  'menu.account': '账户管理',
  'menu.account.balance': '账户余额',
  'menu.account.recharge': '充值记录',
  'menu.account.sale': '销售记录',
  'menu.product': '产品中心',
  'menu.product.appRelease': '应用发布',
  'menu.product.appPackageRelease': '产品包发布',
  'menu.product.editPackageRelease': '编辑产品包',
  'menu.orderRecord': '订单记录',
  'menu.saleOrder': '销售订单',
  'menu.myClient': '我的客户',

  'data.nodata': '暂无数据',
  'error.logout.btn.label1': '重新登录',

  'menu.application': '应用中心',
  'menu.organization': '组织结构',
  'menu.organization.group': '成员分组',
  'menu.organization.departments': '成员与部门',
  'menu.manage': '企业管理',
  'menu.manage.info': '企业信息',
  'menu.manage.power': '管理员权限',
  'menu.company': '企业文化',
  'menu.company.brand': '品牌配置',
  'navbar.action.locale': '切换为中文',
  'navbar.user.label1': '编辑头像',
  'navbar.user.label2': '用户ID',
  'navbar.btn.label1': '修改密码',
  'navbar.btn.label2': '退出登录',
  'navbar.upload.msg1': '只能上传 png/jpeg/jpg 格式的图片',
  'navbar.upload.msg2': '图片大小不能超过 5MB',
  'navbar.upload.error': '上传失败，请重新尝试',
  'navbar.upload.success': '操作成功',
  'network.error': '服务异常',
  'role.type.label1': '运营管理员',
  'role.type.label2': '代理商',
  'role.type.label3': '销售',
  'role.type.label4': '开发者',
  'footer.label1': '隐私条款',
  ...localePassword,
  ...localeSettings,
  ...localeSearch,
  ...localeLogin,
  ...localeArCode,
};

import localeLogin from '@/views/login/locale/en-US';

import localePassword from '@/components/password/locale/en-US';
import localeArCode from '@/components/ar-qr-code/locale/en-US';

import localeSettings from './en-US/settings';
import localeSearch from './en-US/search';

export default {
  'system.title': 'Operational Management System',
  'menu.agent': 'Agent',
  'menu.agent.level': 'Agent Level',
  'menu.agent.management': 'Agent Management',
  'menu.agent.recharge': 'Agent Recharge',
  'menu.deal': 'Deal Management',
  'menu.deal.list': 'Deal List',
  'menu.deal.approval': 'Deal Approval',
  'menu.user.manage': 'User Manage',
  'menu.customer.manage': 'Customer Manage',
  'menu.account': 'Account',
  'menu.account.balance': 'Account Balance',
  'menu.account.recharge': 'Account Recharge',
  'menu.account.sale': 'Account Sale',
  'menu.product': 'Product Center',
  'menu.product.appRelease': 'Application Release',
  'menu.product.appPackageRelease': 'Application package release',
  'menu.product.editPackageRelease': 'Edit product package',
  'menu.orderRecord': 'Order record',
  'menu.saleOrder': 'Sales Order',
  'menu.myClient': 'My Client',

  'data.nodata': 'No data available at the moment',
  'error.logout.btn.label1': 'Log in again',

  'menu.application': 'Application Center',
  'menu.organization': 'Organization',
  'menu.organization.group': 'Member grouping',
  'menu.organization.departments': 'Member department',
  'menu.manage': 'Company management',
  'menu.manage.info': 'Enterprise information',
  'menu.manage.power': 'Rights of administrators',
  'menu.company': 'Enterprise culture',
  'menu.company.brand': 'Brand allocation',
  'navbar.action.locale': 'Switch to English',
  'navbar.user.label1': 'Edit Avatar',
  'navbar.user.label2': 'UserID',
  'navbar.btn.label1': 'Change Password',
  'navbar.btn.label2': 'Logout',
  'navbar.upload.msg1': 'Only images in png/jpeg/jpg format can be uploaded',
  'navbar.upload.msg2': 'The image size cannot exceed 5MB',
  'navbar.upload.error': 'Upload failed, please try again',
  'navbar.upload.success': 'Operate successfully',
  'network.error': 'Server error',
  'role.type.label1': 'Operations Admin',
  'role.type.label2': 'Agent',
  'role.type.label3': 'Sales',
  'role.type.label4': 'Developer',
  'footer.label1': 'Privacy policy',
  ...localeSettings,
  ...localeSearch,
  ...localePassword,
  ...localeLogin,
  ...localeArCode,
};

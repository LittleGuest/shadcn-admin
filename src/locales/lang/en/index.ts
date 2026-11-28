import apps from './apps.json'
import auth from './auth.json'
import chats from './chats.json'
import clerk from './clerk.json'
import common from './common.json'
import dashboard from './dashboard.json'
import errors from './errors.json'
import nav from './nav.json'
import settings from './settings.json'
import tasks from './tasks.json'
import users from './users.json'

export default {
  ...apps,
  ...auth,
  ...chats,
  ...clerk,
  ...common,
  ...dashboard,
  ...errors,
  ...nav,
  ...settings,
  ...tasks,
  ...users,
}

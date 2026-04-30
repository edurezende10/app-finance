const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const groupController = require('../controllers/groupController');
const groupMemberController = require('../controllers/groupMemberController');

router.use(authenticateToken);

router.post('/', groupController.createGroup);
router.get('/', groupController.getGroups);
router.get('/:id', groupController.getGroup);
router.put('/:id', groupController.updateGroup);
router.delete('/:id', groupController.deleteGroup);

router.post('/:id/members', groupMemberController.addMember);
router.get('/:id/members', groupMemberController.listMembers);
router.delete('/:id/members/:memberId', groupMemberController.deleteMember);

module.exports = router;
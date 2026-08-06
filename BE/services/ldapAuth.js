/**
 * Mock LDAP/Active Directory authentication service
 */

const authenticateLDAP = async (username, password) => {
  // In a real scenario, this would use a library like ldapjs to connect to an AD server
  console.log(`[LDAP Auth] MOCK: Attempting to authenticate user ${username} via LDAP.`);
  
  // Simulate successful LDAP login for any user that ends with @minhtu.local
  if (username.endsWith('@minhtu.local') && password === '123456') {
    return {
      success: true,
      user: {
        name: 'LDAP User',
        email: username,
        role: 'Staff',
        department: 'IT Support'
      }
    };
  }
  
  return {
    success: false,
    message: 'LDAP authentication failed.'
  };
};

module.exports = {
  authenticateLDAP
};

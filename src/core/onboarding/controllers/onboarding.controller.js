exports.showOnboarding = (req, res) => {
  const user = req.session?.tenantUser;
  if (!user) {
    return res.redirect('/');
  }

  res.render('onboarding', {
    layout: 'layout',
    title: 'Zugriffsrechte erforderlich',
    user
  });
};

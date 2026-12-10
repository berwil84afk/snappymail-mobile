<?php

use RainLoop\Enumerations\PluginPropertyType;
use RainLoop\Plugins\Property;

/**
 * Mobile Swipe
 *
 * Swipe gestures and touch friendly styling for the SnappyMail mobile layout
 * (screens up to 799px, where SnappyMail sets html.rl-mobile).
 * Only CSS and JavaScript, no server side changes.
 */
class MobileSwipePlugin extends \RainLoop\Plugins\AbstractPlugin
{
	const
		NAME     = 'Mobile Swipe',
		AUTHOR   = 'berwil84afk',
		URL      = 'https://github.com/berwil84afk/snappymail-mobile',
		VERSION  = '0.2.1',
		RELEASE  = '2026-12-10',
		REQUIRED = '2.38.0',
		CATEGORY = 'General',
		LICENSE  = 'MIT',
		DESCRIPTION = 'Swipe gestures for phones: delete or mark read in the list, next/previous message, folder panel, pull to refresh. Touch friendly styling.';

	public function Init(): void
	{
		$this->UseLangs(true);
		$this->addCss('style.css');
		$this->addJs('js/swipe.js');
	}

	protected function configMapping(): array
	{
		$aActions = [
			['id' => 'delete', 'name' => 'Delete (move to trash)'],
			['id' => 'archive', 'name' => 'Archive'],
			['id' => 'toggle-seen', 'name' => 'Mark read / unread'],
			['id' => 'none', 'name' => 'Nothing']
		];

		$aMsgActions = [
			['id' => 'next', 'name' => 'Next message'],
			['id' => 'prev', 'name' => 'Previous message'],
			['id' => 'back', 'name' => 'Back to the list'],
			['id' => 'none', 'name' => 'Nothing']
		];

		return [
			Property::NewInstance('swipe_left')
				->SetLabel('Swipe left in message list')
				->SetType(PluginPropertyType::SELECT)
				->SetOptions($aActions)
				->SetDefaultValue('delete')
				->SetAllowedInJs(true),
			Property::NewInstance('swipe_right')
				->SetLabel('Swipe right in message list')
				->SetType(PluginPropertyType::SELECT)
				->SetOptions($aActions)
				->SetDefaultValue('toggle-seen')
				->SetAllowedInJs(true),
			Property::NewInstance('msg_swipe_left')
				->SetLabel('Swipe left in an open message')
				->SetType(PluginPropertyType::SELECT)
				->SetOptions($aMsgActions)
				->SetDefaultValue('next')
				->SetAllowedInJs(true),
			Property::NewInstance('msg_swipe_right')
				->SetLabel('Swipe right in an open message')
				->SetType(PluginPropertyType::SELECT)
				->SetOptions($aMsgActions)
				->SetDefaultValue('prev')
				->SetAllowedInJs(true),
			Property::NewInstance('folder_swipe')
				->SetLabel('Swipe right on the message list opens the folder panel')
				->SetType(PluginPropertyType::BOOL)
				->SetDefaultValue(true)
				->SetAllowedInJs(true),
			Property::NewInstance('pull_refresh')
				->SetLabel('Pull down to refresh the message list')
				->SetType(PluginPropertyType::BOOL)
				->SetDefaultValue(true)
				->SetAllowedInJs(true),
			Property::NewInstance('compose_fab')
				->SetLabel('Floating compose button')
				->SetType(PluginPropertyType::BOOL)
				->SetDefaultValue(true)
				->SetAllowedInJs(true)
		];
	}
}
